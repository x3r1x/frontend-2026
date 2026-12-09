const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateCredentials(email: string, password: string) {
    if (!emailPattern.test(email)) {
        return "Enter a valid email address"
    }

    if (password.length < 6) {
        return "Password must be at least 6 characters"
    }

    return ""
}

export default validateCredentials;
