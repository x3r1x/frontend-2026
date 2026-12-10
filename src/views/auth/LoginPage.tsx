import {useState} from "react";
import {getToken, login, logout} from "../../services/auth.ts";
import useTheme from "../../utils/themeContext/useTheme.tsx";
import validateCredentials from "./validateCredentials.ts";
import style from "./AuthPage.module.css";

function LoginPage() {
    const {theme} = useTheme()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [signedIn, setSignedIn] = useState(() => Boolean(getToken()))

    const containerThemeClassName = theme === "dark" ? style.containerDark : ""
    const cardThemeClassName = theme === "dark" ? style.cardDark : ""

    async function handleLogin() {
        const address = email.trim()

        const validationError = validateCredentials(address, password)
        if (validationError) return

        try {
            await login(address, password)

            setEmail("")
            setPassword("")
            setSignedIn(true)
        } catch (error) {
            const message = error.message
            console.error(message)
        }
    }

    function handleLogout() {
        logout()
        setSignedIn(false)
    }

    return (
        <div className={style.container + " " + containerThemeClassName}>
            {
                signedIn
                ? (
                    <div className={style.card + " " + cardThemeClassName}>
                        <h1 className={style.cardHeader}>Signed in</h1>
                        <a className={style.actionButton} onClick={handleLogout}>Log out</a>
                    </div>
                )
                : (
                    <div className={style.card + " " + cardThemeClassName} onKeyDown={event => {
                        if (event.key === "Enter") {
                            handleLogin()
                        }
                    }}>
                        <h1 className={style.cardHeader}>Log in</h1>

                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            className={style.cardInput}
                            onChange={event => setEmail(event.target.value)}
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            className={style.cardInput}
                            onChange={event => setPassword(event.target.value)}
                        />

                        <a className={style.actionButton} onClick={handleLogin}>Log in</a>
                    </div>
                )
            }
        </div>
    )
}

export default LoginPage;
