export class InvalidCredentialsError extends Error {
    constructor() {
        super("Invalid email or password");
    }
}
// The user is logged in (authenticated) but isn't allowed to do this
// (not authorized). Answered with 403, not 401.
export class AdminRequiredError extends Error {
    constructor() {
        super("Only admins can do this");
    }
}
