/* Componente Input personalizado*/
const InputWithIcon = ({
    register,
    name,
    type,
    placeholder,
    icon: Icon,
    registerOptions = {},
    errors,
    ...rest
}) => {
    return (
        <>
            <label className="input input-md input-bordered my-2 flex items-center gap-2 text-slate-400 shadow-md">
                {Icon && <Icon className="size-5" />}
                <input
                    type={type ? type : "text"}
                    className="grow"
                    placeholder={placeholder}
                    {...register(name, registerOptions)}
                    {...rest}
                />
            </label>
            {errors && (
                <p className="text-red-500 text-start text-xs font-semibold">{errors.message}</p>
            )}
        </>
    );
};

export default InputWithIcon;
