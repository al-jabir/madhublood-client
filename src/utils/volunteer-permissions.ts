import type { ApiUser } from "@/types/api";
export type VolunteerPermission = "submit-referrals" | "coordinate-requests";
export function canVolunteer(user: Pick<ApiUser,"roles" | "volunteerPermissions"> | null | undefined, permission: VolunteerPermission) {
 return !!user && (!user.roles.includes("super-admin") && user.roles.includes("admin") || (!user.roles.includes("super-admin") && user.roles.includes("volunteer") && user.volunteerPermissions?.includes(permission) === true));
}
