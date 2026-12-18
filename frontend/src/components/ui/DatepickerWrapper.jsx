import { forwardRef } from "react";
import Datepicker from "react-tailwindcss-datepicker";

/* Componente para selecionar una fecha personalizado*/
// eslint-disable-next-line react/display-name
const DatepickerWrapper = forwardRef((props, ref) => {

    const { value, onChange, errors } = props;

    const handleChange = (newValue) => {
        if (newValue && newValue.startDate) {
            const formattedDate = newValue.startDate;
            onChange(formattedDate);
        } else {
            onChange(null);
        }
    };

    return (
        <>
            <Datepicker
                {...props}
                innerRef={ref}
                i18n={"es"}
                startWeekOn="mon"
                value={
                    value
                        ? { startDate: value, endDate: value }
                        : { startDate: null, endDate: null }
                }
                onChange={handleChange}
            />
            {errors && (
                <p className="text-start text-xs font-semibold text-red-500">
                    {errors.message}
                </p>
            )}
        </>
    );
});

export default DatepickerWrapper;
