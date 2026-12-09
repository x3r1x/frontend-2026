import {useState} from "react";
import {register} from "../../services/auth.ts";
import useTheme from "../../utils/themeContext/useTheme.tsx";
import validateCredentials from "./validateCredentials.ts";
import style from "./AuthPage.module.css";

function RegisterPage() {
    const {theme} = useTheme()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const containerThemeClassName = theme === "dark" ? style.containerDark : ""
    const cardThemeClassName = theme === "dark" ? style.cardDark : ""

    async function handleRegister() {
        const address = email.trim()

        const validationError = validateCredentials(address, password)
        if (validationError) return

        try {
            await register(address, password)

            setEmail("")
            setPassword("")
        } catch (error) {
            const message = error.message
            console.error(message)
        }
    }

    return (
        <div className={style.container + " " + containerThemeClassName}>
            <div className={style.card + " " + cardThemeClassName} onKeyDown={event => {
                if (event.key === "Enter") {
                    handleRegister()
                }
            }}>
                <h1 className={style.cardHeader}>Register</h1>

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

                <a className={style.actionButton} onClick={handleRegister}>Register</a>
            </div>
        </div>
    )
}

export default RegisterPage;
