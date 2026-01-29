import { IsEnum } from "class-validator";

export class ChangeRoleDto {
    @IsEnum(['USER', 'VIP', 'ADMIN'], {
        message: 'role must be one of: USER, VIP, ADMIN',
    })
    role!: 'USER' | 'VIP' | 'ADMIN';
}