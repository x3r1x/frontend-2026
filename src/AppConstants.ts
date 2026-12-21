import icon4 from "./assets/rectangle.png"
import icon3 from "./assets/icon.png"
import icon2 from "./assets/mouse.png"
import icon1 from "./assets/trash icon.png"
import icon0 from "./assets/plus.png"

const TEXT_CONSTANTS = {
    EXPORT_PRESENTATION_TEXT: "Export PDF",
    EXPORT_JSON_TEXT: "Export JSON",
    PREVIEW_TEXT: "Preview",
    THEME_HEADER_TEXT: "Theme",
    THEME_FOOTER_TEXT: "Default: OS",
    THEME_DARK_TEXT: "Dark",
    THEME_LIGHT_TEXT: "Light",
    NEW_SLIDE_TEXT: "New slide",
    ADD_NEW_TEXT_TEXT: "New text",
    ADD_NEW_IMAGE_TEXT: "New image",
    CHANGE_BACKGROUND_TEXT: "Background",
    UNDO_TEXT: "<",
    REDO_TEXT: ">"
}

const PATH_CONSTANTS = {
    PLUS_IMAGE_SRC: icon0,
    TRASH_ICON_SRC: icon1,
    MOUSE_ICON_SRC: icon2,
    APP_ICON_SRC: icon3,
    BACKGROUND_ICON_SRC: icon4,
}

const SCALES_CONSTANTS = {
    UNSELECTED_SLIDE: 0.1,
    SELECTED_SLIDE: 0.15
}

const DEFAULTS = {
    SIZE: {
        width: 160,
        height: 90
    },
    TEXT: "New",
    FONT_FAMILY: "Arial",
    FONT_SIZE: 12,
    COLOR: "#000000"
}

export {
    TEXT_CONSTANTS,
    PATH_CONSTANTS,
    SCALES_CONSTANTS,
    DEFAULTS
}