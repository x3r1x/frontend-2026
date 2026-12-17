import {Link, useLocation, useNavigate} from "react-router-dom";
import {useState} from "react";
import {register} from "../../services/auth.ts";
import useTheme from "../../utils/themeContext/useTheme.tsx";
import validateCredentials from "./validateCredentials.ts";
import style from "./AuthPage.module.css";

function RegisterPage() {
    const navigate = useNavigate()
    const location = useLocation()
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

            navigate("/login", {state: location.state, replace: true})
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className={style.container + " " + containerThemeClassName}>
            <div className={style.card + " " + cardThemeClassName} onKeyDown={event => {
                if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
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
                <Link to="/login" state={location.state}>Log in</Link>
            </div>
        </div>
    )
}

export default RegisterPage;
