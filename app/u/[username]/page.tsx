import ProfileClient from "@/components/profile/ProfileClient";

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  const decoded = decodeURIComponent(username);
  return <ProfileClient username={decoded} />;
}
