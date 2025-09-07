import { LoginPrompt } from "@/components/LoginPrompt";
import SupportLayout from "@/components/SupportLayout";
import { useAuth } from "@/hooks/useAuth";

const Home = () => {
  const { user } = useAuth();
  if (!user) {
    return <LoginPrompt />;
  }
  return <SupportLayout />;
};

export default Home;
