import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { UsersService } from "./users.service";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { CurrentUser, JwtUser } from "../auth/current-user.decorator";
import { ChangeRoleDto } from "./dto/change-role.dto";

@Controller('user')
export class UserController {
    constructor(private readonly usersService: UsersService) { }

    @UseGuards(JwtAuthGuard)
    @Post('role')
    changeRole(
        @CurrentUser() user: JwtUser,
        @Body() dto: ChangeRoleDto,
    ) {
        return this.usersService.updateRole(user, dto.role);
    }
}