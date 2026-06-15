import { IndexComponents } from "./components/IndexComponents"
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";

function App() {

    return (
        <Authenticator>
            {({ user }) => (
                <IndexComponents user={user}/>
            )}
        </Authenticator>
    )
}

export default App
