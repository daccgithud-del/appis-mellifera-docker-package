import { useState, useEffect } from "react";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Input,
    Checkbox,
    Select,
    SelectItem,
} from "@nextui-org/react";
import { IoEye, IoEyeOff } from "react-icons/io5";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
    AddUserSchema,
    EditUserSchema,
} from "../../validation/AddEditUserSchema";
import { DatePicker } from "@heroui/react";
import { getLocalTimeZone, parseDate, today } from "@internationalized/date";
import { ROLE_LABELS_ES, ROLES } from "../../constans/roles";

export default function EditUserModal({
    isOpen,
    onClose,
    user,
    onSave,
    title,
    accion,
}) {
    const [isVisible, setIsVisible] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(
            accion === "Editar" ? EditUserSchema : AddUserSchema,
        ),
        context: { accion },
    });

    const toggleVisibility = () => setIsVisible(!isVisible);

    // Sincronizar valores iniciales del formulario al cambiar el usuario
    useEffect(() => {
        reset();
        if (user) {
            console.log(user);
            reset({
                name: user.name || "",
                lastName: user.lastName || "",
                username: user.username || "",
                email: user.email || "",
                birthday: user?.birthday ? parseDate(user.birthday) : null,
                role: user.role,
                enabled: user.enabled || false,
            });
        }
    }, [user, reset]);

    if (accion === "Editar") {
        if (!user) {
            null;
        }
    }

    const onSubmit = (data) => {
        onSave(
            user
                ? {
                      ...data,
                      userId: user.userId,
                  }
                : {
                      ...data,
                  },
        );

        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            scrollBehavior="inside"
            isDismissable={false}
            isKeyboardDismissDisabled={true}
        >
            <ModalContent>
                {(onClose) => (
                    <>
                        <ModalHeader className="flex flex-col gap-1">
                            {title}
                        </ModalHeader>
                        <ModalBody>
                            <form
                                id="form-add-edit"
                                className="flex flex-col gap-5"
                                onSubmit={handleSubmit(onSubmit)}
                            >
                                <Input
                                    label="Nombre"
                                    name="name"
                                    {...register("name")}
                                    isInvalid={errors.name}
                                    errorMessage={errors.name?.message}
                                />
                                <Input
                                    label="Apellido"
                                    name="lastName"
                                    {...register("lastName")}
                                    isInvalid={errors.lastName}
                                    errorMessage={errors.lastName?.message}
                                />
                                <Input
                                    label="Nombre de usuario"
                                    name="username"
                                    {...register("username")}
                                    isInvalid={errors.username}
                                    errorMessage={errors.username?.message}
                                />
                                {accion === "Agregar" && (
                                    <Input
                                        label="Contraseña"
                                        name="password"
                                        endContent={
                                            <button
                                                className="focus:outline-none"
                                                type="button"
                                                onClick={toggleVisibility}
                                                aria-label="toggle password visibility"
                                            >
                                                {isVisible ? (
                                                    <IoEyeOff className="pointer-events-none text-2xl text-default-400" />
                                                ) : (
                                                    <IoEye className="pointer-events-none text-2xl text-default-400" />
                                                )}
                                            </button>
                                        }
                                        type={isVisible ? "text" : "password"}
                                        {...register("password")}
                                        isInvalid={errors.password}
                                        errorMessage={errors.password?.message}
                                    />
                                )}

                                <Input
                                    label="Email"
                                    name="email"
                                    type="email"
                                    {...register("email")}
                                    isInvalid={errors.email}
                                    errorMessage={errors.email?.message}
                                />
                                <Controller
                                    name="birthday"
                                    control={control}
                                    render={({ field }) => (
                                        <DatePicker
                                            showMonthAndYearPickers
                                            label="Fecha de nacimiento"
                                            {...field}
                                            maxValue={today(getLocalTimeZone())}
                                            isInvalid={!!errors.birthday}
                                            errorMessage={
                                                errors.birthday?.message
                                            }
                                        />
                                    )}
                                />
                                <Select
                                    label="Rol"
                                    name="role"
                                    defaultSelectedKeys={[user?.role || "USER"]}
                                    {...register("role")}
                                    isInvalid={errors.role}
                                    errorMessage={errors.role?.message}
                                >
                                    {Object.keys(ROLES).map((roleKey) => (
                                        <SelectItem
                                            key={roleKey}
                                            value={roleKey}
                                        >
                                            {ROLE_LABELS_ES[roleKey]}
                                        </SelectItem>
                                    ))}
                                </Select>
                                <Checkbox
                                    {...register("enabled")}
                                    isInvalid={errors.enabled}
                                    errorMessage={errors.enabled?.message}
                                >
                                    Activo
                                </Checkbox>
                            </form>
                        </ModalBody>
                        <ModalFooter>
                            <Button
                                color="danger"
                                variant="light"
                                onPress={onClose}
                            >
                                Cancelar
                            </Button>
                            <Button
                                form="form-add-edit"
                                color="primary"
                                type="submit"
                            >
                                {accion}
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
    );
}
