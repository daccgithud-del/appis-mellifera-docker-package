import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
    Input,
    Textarea,
    Button,
    Card,
    CardBody,
    CardHeader,
} from "@nextui-org/react";

const schema = yup.object().shape({
    name: yup.string().required("El nombre es obligatorio"),
    email: yup
        .string()
        .email("Correo no válido")
        .required("El correo es obligatorio"),
    message: yup
        .string()
        .min(10, "El mensaje debe tener al menos 10 caracteres"),
});

export default function ContactForm() {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm({
        resolver: yupResolver(schema),
    });

    const onSubmit = async (data) => {
        console.log("Datos enviados:", data);
        // Aquí podrías llamar a una API
        reset();
    };

    return (
        <div className="flex items-center justify-center">
            <Card className="w-full max-w-lg shadow-lg">
                <CardHeader className="flex flex-col text-center text-2xl font-bold text-yellow-600">
                    <h1 className="text-xl font-bold text-yellow-800 drop-shadow-lg md:text-2xl lg:text-3xl">
                        Quieres formar parte de Appis ?
                    </h1>
                    <h2 className="text-2xl md:text-3xl lg:text-4xl">Contáctanos</h2>
                </CardHeader>
                <CardBody>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-4"
                    >
                        <Input
                            label="Nombre"
                            variant="bordered"
                            isInvalid={!!errors.name}
                            errorMessage={errors.name?.message}
                            {...register("name")}
                        />

                        <Input
                            label="Correo electrónico"
                            variant="bordered"
                            type="email"
                            isInvalid={!!errors.email}
                            errorMessage={errors.email?.message}
                            {...register("email")}
                        />

                        <Textarea
                            label="Mensaje"
                            variant="bordered"
                            minRows={4}
                            isInvalid={!!errors.message}
                            errorMessage={errors.message?.message}
                            {...register("message")}
                        />

                        <Button
                            type="submit"
                            color="warning"
                            isLoading={isSubmitting}
                            className="mx-auto my-4 w-fit rounded-xl bg-warning p-2 text-center text-xl font-medium shadow-lg shadow-warning-300 transition duration-400 hover:scale-105 hover:bg-amber-500 hover:shadow-xl hover:shadow-yellow-500 focus:bg-amber-500 focus:shadow-xl lg:text-lg"
                        >
                            Enviar mensaje
                        </Button>
                    </form>
                </CardBody>
            </Card>
        </div>
    );
}
