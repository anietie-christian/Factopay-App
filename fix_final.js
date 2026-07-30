const fs = require('fs');

// ProfileScreen
let profile = fs.readFileSync('src/screens/Main/ProfileScreen.tsx', 'utf8');
profile = profile.replace(/colors as staticColors/g, 'colors');
profile = profile.replace(/spacing as staticSpacing/g, 'spacing');
profile = profile.replace(/radii as staticRadii/g, 'radii');
profile = profile.replace(/import \{ spacing, radii \} from '\.\.\/\.\.\/theme\/spacing';/, '');
profile = profile.replace(/import \{ colors \} from '\.\.\/\.\.\/theme\/colors';/, '');
profile = profile.replace(/const \{ colors, spacing, radii \} = useTheme\(\);/g, '');
profile = profile.replace(/export const ProfileScreen = \(\{ navigation \}: any\) => \{/, "import { colors } from '../../theme/colors';\nimport { spacing, radii } from '../../theme/spacing';\nexport const ProfileScreen = ({ navigation }: any) => {");
fs.writeFileSync('src/screens/Main/ProfileScreen.tsx', profile);

// PhoneInput
let phone = fs.readFileSync('src/components/PhoneInput.tsx', 'utf8');
phone = phone.replace(/radii\.md/g, '8');
fs.writeFileSync('src/components/PhoneInput.tsx', phone);

// KycStatus
let kyc = fs.readFileSync('src/screens/kyc/KycStatusScreen.tsx', 'utf8');
kyc = kyc.replace(/"NOT_STARTED"/g, '"PENDING"');
kyc = kyc.replace(/const status = kycStatus || 'PENDING';/g, "const status = 'PENDING';");
kyc = kyc.replace(/statusColorMap\[status\] \? \(colors as any\)\[statusColorMap\[status\]\] : colors\.primary/g, "colors.primary");
fs.writeFileSync('src/screens/kyc/KycStatusScreen.tsx', kyc);
