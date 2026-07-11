import "react-native-gesture-handler";
import { DatabaseProvider } from "./src/db/DatabaseProvider";
import { AppNavigator } from "./src/navigation/AppNavigator";

export default function App() {
  return (
    <DatabaseProvider>
      <AppNavigator />
    </DatabaseProvider>
  );
}
