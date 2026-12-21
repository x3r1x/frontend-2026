import {Link} from "react-router-dom"
import style from "./ActionButton.module.css"

type ActionButtonProps = {
    children: string
    to?: string
    onClick?: () => void
}

function ActionButton(props: ActionButtonProps) {
    if (props.to) {
        return <Link className={style.button} to={props.to}>{props.children}</Link>
    }

    return (
        <button className={style.button} type="button" onClick={props.onClick}>
            {props.children}
        </button>
    )
}

export default ActionButton
