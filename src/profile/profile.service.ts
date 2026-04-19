import { BadGatewayException, BadRequestException, HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { HttpService } from '@nestjs/axios';
import { catchError, firstValueFrom, map } from 'rxjs';
import { AgifyResponse, GenderizeResponse, NationalizeResponse } from 'src/utils/type';
import { AgeGroup, Gender, Prisma, Profile } from '~gen/prisma/client';
import { PrismaService } from 'src/shared/prisma.service';
import { ResponseWithMessage } from 'src/utils/response.interceptors';
import { GetProfileDto } from './dto/get-profile.dto';

const testData: [GenderizeResponse, AgifyResponse, NationalizeResponse] = [
  { count: 10195, name: 'adeola', gender: 'female', probability: 0.7 },
  { count: 1670, name: 'adeola', age: 58 },
  {
    count: 10526,
    name: 'adeola',
    country: [
      { country_id: 'NG', probability: 0.4037187603774566 },
      { country_id: 'NE', probability: 0.23584387395200793 },
      { country_id: 'US', probability: 0.00781312797613162 },
      { country_id: 'NO', probability: 0.007451245436498716 },
      { country_id: 'GB', probability: 0.006147754243336432 }
    ]
  }
]

@Injectable()
export class ProfileService {
  constructor(private readonly httpService: HttpService, private readonly prisma: PrismaService) {}
  async create(createProfileDto: CreateProfileDto) {
    const {name} = createProfileDto;
    const existing = await this.profile({name});
    if (existing) {
      return new ResponseWithMessage(existing, "Profile already exists");
    }
    const enrichData = await Promise.all([
      this.genderize(name),
      this.agify(name),
      this.nationalize(name)
    ]).catch((e) => {
      console.log(e);
      if (e instanceof HttpException) {
        throw new BadGatewayException(e.message);
      }
      throw new InternalServerErrorException();
    });
    // const enrichData = testData;
    const {gender, probability: gender_probability, count: sample_size} = enrichData[0];
    const {age} = enrichData[1];
    const {country_id, probability: country_probability} = enrichData[2].country[0];
    return this.createProfile({
      name,
      gender: gender!,
      gender_probability, 
      sample_size,
      age,
      age_group: this.getAgeGroup(age),
      country_id,
      country_probability
    })
  }

  findAll(getProfileDto: GetProfileDto) {
    return this.profiles({
      where: getProfileDto
    });
  }

  async findOne(id: string) {
    const profile = await this.profile({id});
    if (!profile) throw new BadRequestException('Profile does not exist');
    return profile;
  }

  update(id: number, updateProfileDto: UpdateProfileDto) {
    return `This action updates a #${id} profile`;
  }

  async remove(id: string) {
    await this.deleteProfile({id}).catch(e=> {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code == 'P2025') {
        throw new BadRequestException('Profile does not exist')
      }
      throw e;
    });
  }
  private getAgeGroup(age: number) {
    if (age <= 12){
      return AgeGroup.child;
    }
    else if (age <= 19) {
      return AgeGroup.teenager;
    }
    else if (age <= 59) {
      return AgeGroup.adult;
    }
    return AgeGroup.senior;
  }
  private async genderize(name: string)   {
    const { data } = await firstValueFrom(this.httpService.get<GenderizeResponse>(`https://api.genderize.io?name=${name}`).pipe(
      catchError((error) => {
        console.log(error)
        throw this.externalApiError('Genderize');
      })
    ));
    if (data.gender === null || data.count === 0) {
      throw new BadRequestException('No prediction available for the provided name')
    }
    
    return data
  }
  private async agify(name: string)   {
    const { data } = await firstValueFrom(this.httpService.get<AgifyResponse>(`https://api.agify.io?name=${name}`).pipe(
      catchError((error) => {
        console.log(error)
        throw this.externalApiError('Agify');
      })
    ));
    if (data.age === null || data.count === 0) {
      throw new BadRequestException('No prediction available for the provided name')
    }
    
    return data
  }
  private async nationalize(name: string)   {
    const { data } = await firstValueFrom(this.httpService.get<NationalizeResponse>(`https://api.nationalize.io?name=${name}`).pipe(
      catchError((error) => {
        console.log(error)
        throw this.externalApiError('Nationalize');
      })
    ));
    if (data.country.length === 0 || data.count === 0) {
      throw new BadRequestException('No prediction available for the provided name')
    }

    return data
  }
  private externalApiError(name: string) {
    return new BadGatewayException(`${name} returned an invalid response`);
  }
  private async profile(
    profileWhereUniqueInput: Prisma.ProfileWhereUniqueInput,
  ): Promise<Profile | null> {
    return this.prisma.profile.findUnique({
      where: profileWhereUniqueInput,
    });
  }
  private async profiles(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.ProfileWhereUniqueInput;
    where?: Prisma.ProfileWhereInput;
    orderBy?: Prisma.ProfileOrderByWithRelationInput;
  }): Promise<Profile[]> {
    const { skip, take, cursor, where, orderBy } = params;
    return await this.prisma.profile.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
    });
  }
  private async createProfile(data: Prisma.ProfileCreateInput): Promise<Profile> {
    return this.prisma.profile.create({
      data,
    });
  }
  private async deleteProfile(profileWhereUniqueInput: Prisma.ProfileWhereUniqueInput): Promise<Profile> {
    return this.prisma.profile.delete({
      where: profileWhereUniqueInput
    });
  }
}
