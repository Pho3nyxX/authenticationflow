function AuthButton({
    children,
    type = 'submit',
    disabled = false
}) {
    return (
        <button
            type={type}
            disabled={disabled}
        >
            {children}
        </button>
    );
}

export default AuthButton;