import { useState } from "react";
import { IoEye, IoEyeOff } from "react-icons/io5";
import { GiPadlockOpen } from "react-icons/gi";

/* Input de contraseña personalizado */
const PasswordInputWithVisibility = ({
    register,
    name,
    placeholder,
    registerOptions = {},
    errors,
    ...rest
}) => {
    const [visibility, setVisibility] = useState(false);

    return (
        <>
            <label className="input input-md input-bordered my-2 flex items-center gap-2 text-slate-400 shadow-md">
                <GiPadlockOpen className="size-5" />
                <input
                    type={visibility ? "text" : "password"}
                    className="grow"
                    placeholder={placeholder}
                    autoComplete="new-password"
                    {...register(name, registerOptions)}
                    {...rest} // Aquí se propagan los props adicionales al input
                />
                <button
                    type="button"
                    onClick={() => setVisibility(!visibility)}
                    className="focus:outline-none"
                >
                    {visibility ? (
                        <IoEyeOff className="size-5" />
                    ) : (
                        <IoEye className="size-5" />
                    )}
                </button>
            </label>
            {errors && (
                <p className="text-red-500 text-start text-xs font-semibold">{errors.message}</p>
            )}
        </>
    );
};

export default PasswordInputWithVisibility;
