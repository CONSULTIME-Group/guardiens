import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as useSubscriptionAccess } from "./useSubscriptionAccess-D-ZuhXI-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAccessLevel-Y5kMRPHt.js
var useAccessLevel = () => {
	const { user, isAuthenticated, loading: authLoading, activeRole } = useAuth();
	const { hasAccess, loading: subLoading } = useSubscriptionAccess();
	const loading = authLoading || subLoading;
	if (!isAuthenticated || !user) return {
		level: 0,
		profileCompletion: 0,
		identityVerified: false,
		identityRecommended: false,
		canApplyMissions: false,
		canApplyGuards: false,
		canPublish: false,
		loading
	};
	const completion = user.profileCompletion || 0;
	const identityVerified = user.identityVerified ?? false;
	const effectiveRole = user.role === "both" ? activeRole : user.role;
	const identityRecommended = !identityVerified;
	if (completion < 40) return {
		level: 1,
		profileCompletion: completion,
		identityVerified,
		identityRecommended,
		canApplyMissions: false,
		canApplyGuards: false,
		canPublish: effectiveRole === "owner",
		loading
	};
	if (!identityVerified) {
		if (effectiveRole === "owner") return {
			level: 2,
			profileCompletion: completion,
			identityVerified: false,
			identityRecommended: true,
			canApplyMissions: true,
			canApplyGuards: true,
			canPublish: true,
			loading
		};
		return {
			level: 2,
			profileCompletion: completion,
			identityVerified: false,
			identityRecommended: true,
			canApplyMissions: true,
			canApplyGuards: hasAccess,
			canPublish: false,
			loading
		};
	}
	if (effectiveRole === "owner") return {
		level: "3B",
		profileCompletion: completion,
		identityVerified: true,
		identityRecommended: false,
		canApplyMissions: true,
		canApplyGuards: true,
		canPublish: true,
		loading
	};
	if (hasAccess) return {
		level: 4,
		profileCompletion: completion,
		identityVerified: true,
		identityRecommended: false,
		canApplyMissions: true,
		canApplyGuards: true,
		canPublish: true,
		loading
	};
	return {
		level: "3A",
		profileCompletion: completion,
		identityVerified: true,
		identityRecommended: false,
		canApplyMissions: true,
		canApplyGuards: false,
		canPublish: false,
		loading
	};
};
//#endregion
export { useAccessLevel as t };
