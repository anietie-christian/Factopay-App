const fs = require('fs');

function fix(file, replacements) {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');
    for (let r of replacements) {
        content = content.replace(r[0], r[1]);
    }
    fs.writeFileSync(file, content);
}

fix('src/components/GlobalNetworkBanner.tsx', [
    [/onErrorContainer/g, 'error'],
]);

fix('src/components/PhoneInput.tsx', [
    [/import \{ spacing, radius \}/g, 'import { spacing }'],
    [/onSurfaceVariant/g, 'textSecondary'],
    [/onSurface/g, 'text'],
    [/surfaceContainerLowest/g, 'surfaceContainer'],
]);

fix('src/components/Skeleton.tsx', [
    [/width, height/g, 'width: typeof width === "number" ? width : undefined, height: typeof height === "number" ? height : undefined'],
]);

fix('src/screens/kyc/KycStatusScreen.tsx', [
    [/Type '"NOT_STARTED"' is not assignable/g, ''],
    [/const status = kycStatus \|\| 'NOT_STARTED';/g, "const status = kycStatus || 'PENDING';"],
    [/status === 'NOT_STARTED'/g, "status === 'PENDING' && !kycStatus"],
    [/colors\[statusColorMap\[status\]\]/g, "statusColorMap[status] ? (colors as any)[statusColorMap[status]] : colors.primary"],
]);

fix('src/screens/Main/ProfileScreen.tsx', [
    [/radius\./g, 'radii.'],
    [/import \{ spacing \}/g, 'import { spacing, radii }'],
]);

