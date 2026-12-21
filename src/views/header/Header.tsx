import {Link} from "react-router-dom";
import style from "./Header.module.css";
import inputStyle from "../../components/general/textInput/TextInput.module.css";
import AppIcon from "../../components/header/appIcon/AppIcon.js";
import ThemeSwitcher from "../../components/header/themeSwitcher/ThemeSwitcher.js";
import HeaderButton from "../../components/header/headerButton/HeaderButton.js";
import {TEXT_CONSTANTS} from "../../AppConstants.js";
import TextInput from "../../components/general/textInput/TextInput.js";
import useTheme from "../../utils/themeContext/useTheme.tsx";
import useJsonExport from "../../utils/useJsonExport.js"
import usePdfExport from "../../utils/usePdfExport.tsx";
import {useAppDispatch} from "../../utils/useAppDispatch.tsx";
import {updatePresentationName} from "../../store/slices/presentationSlice.ts";
import {useSelector} from "react-redux";
import type {RootState} from "../../store";

type HeaderProps = {
    presentationName: string,
    onPreviewClick: () => void,
    canUndo: boolean,
    canRedo: boolean,
    onUndo: () => void,
    onRedo: () => void
}

function Header(props: HeaderProps) {
    const {theme} = useTheme()
    const {exportToJson} = useJsonExport()
    const {exportToPdf} = usePdfExport()

    const dispatch = useAppDispatch()
    const currentState = useSelector((state: RootState) => state.presentation.presentation)

    if (!currentState) {
        return null
    }

    const containerThemeClassName = theme === "light"
        ? style.containerLight
        : style.containerDark

    const textInputThemeClassName = theme === "light"
        ? inputStyle.nameFieldLight
        : inputStyle.nameFieldDark

    return (
        <div className={style.container + " " + containerThemeClassName}>
            <div className={style.nameDiv}>
                <Link to="/" aria-label="Мои презентации" title="Мои презентации"><AppIcon/></Link>
                <TextInput
                    text={props.presentationName}
                    className={inputStyle.nameField + " " + textInputThemeClassName}
                    editable={true}
                    onChange={(name: string) => dispatch(updatePresentationName({name}))}
                />
            </div>

            <div className={style.actionDiv}>
                <HeaderButton
                    text={TEXT_CONSTANTS.UNDO_TEXT}
                    enabled={props.canUndo}
                    onClick={props.onUndo}
                />

                <HeaderButton
                    text={TEXT_CONSTANTS.REDO_TEXT}
                    enabled={props.canRedo}
                    onClick={props.onRedo}
                />

                <ThemeSwitcher/>

                <HeaderButton
                    text={TEXT_CONSTANTS.PREVIEW_TEXT}
                    enabled={true}
                    onClick={props.onPreviewClick}
                />

                <HeaderButton
                    text={TEXT_CONSTANTS.EXPORT_PRESENTATION_TEXT}
                    enabled={true}
                    onClick={() => exportToPdf(currentState)}
                />

                <HeaderButton
                    text={TEXT_CONSTANTS.EXPORT_JSON_TEXT}
                    enabled={true}
                    onClick={() => exportToJson(currentState)}
                />
            </div>
        </div>
    )
}

export default Header;