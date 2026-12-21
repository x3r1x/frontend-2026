import {useAppDispatch} from "../../utils/useAppDispatch";
import {setToast} from "../../store/slices/uiSlice";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {useState} from "react";
import {register} from "../../services/auth.ts";
import useTheme from "../../utils/themeContext/useTheme.tsx";
import validateCredentials from "./validateCredentials.ts";
import style from "./AuthPage.module.css";

function RegisterPage() {
    const dispatch = useAppDispatch()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const navigate = useNavigate()
    const location = useLocation()
    const {theme} = useTheme()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const containerThemeClassName = theme === "dark" ? style.containerDark : ""
    const cardThemeClassName = theme === "dark" ? style.cardDark : ""

    async function handleRegister() {
        if (loading) {
            return
        }

        const address = email.trim()

        const validationError = validateCredentials(address, password)
        setError(validationError)

        if (validationError) {
            return
        }

        setLoading(true)

        try {
            await register(address, password)

            dispatch(setToast({message: "Registration successful. Please log in.", type: "success"}))
            navigate("/login", {state: location.state, replace: true})
        } catch (error) {
            setError(error instanceof Error && !(error instanceof TypeError)
                ? error.message
                : "Could not connect to the server. Please try again.")
        } finally {
            setLoading(false)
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
                    disabled={loading}
                    type="email"
                    placeholder="Email"
                    value={email}
                    className={style.cardInput}
                    onChange={event => setEmail(event.target.value)}
                />

                <input
                    disabled={loading}
                    type="password"
                    placeholder="Password"
                    value={password}
                    className={style.cardInput}
                    onChange={event => setPassword(event.target.value)}
                />

                {error && <div className={style.error}>{error}</div>}

                <button className={style.actionButton} disabled={loading} onClick={handleRegister}>
                    {loading
                        ? "Registering..."
                        : "Register"
                    }
                </button>

                <Link to="/login" state={location.state}>Log in</Link>
            </div>
        </div>
    )
}

export default RegisterPage;
