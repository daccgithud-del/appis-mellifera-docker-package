import { useState } from "react";
import {
    Button,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    useDisclosure,
} from "@heroui/react";
import { HiOutlineClipboardDocumentCheck } from "react-icons/hi2";

const analysisOptions = {
    "Análisis fisicoquímicos": ["Análisis fisicoquímico", "Análisis térmico"],
    "Actividad biológica": [
        "Actividad antioxidante medida en Trolox",
        "Actividad antioxidante DPPH",
        "Actividad antioxidante medida por ORAC",
        "Actividad antimicrobiana E. Coli",
        "Actividad antimicrobiana C. albicans",
        "Actividad antimicrobiana S. aureus",
    ],
    "Análisis cromatográficos": [
        "GC-MECD",
        "HPLC Azúcares",
        "HPLC Plaguicidas",
    ],
    "Análisis de Espectroscopia": ["RAMAN", "IR-ATR", "RAMAN PORTÁTIL"],
    "Huella de origen": ["Huella de origen"],
};

const DocumentChecker = ({ sample }) => {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [missingDocs, setMissingDocs] = useState([]);

    const checkMissingDocs = () => {
        const result = [];

        // Mapeamos los nombres de análisis presentes
        const existingAnalysisNames = sample.analyses.map(
            (a) => a.analysesName,
        );

        // 1. Revisión por cada tipo de análisis esperado
        Object.entries(analysisOptions).forEach(
            ([analysisName, expectedSubs]) => {
                const analysisInSample = sample.analyses.find(
                    (a) => a.analysesName === analysisName,
                );

                if (!analysisInSample) {
                    // Si no hay ningún análisis de esta categoría
                    result.push({
                        analysis: analysisName,
                        missingSubAnalysis:"Todos",
                        missingAll: true,
                        message: `Faltan todos los tipos de análisis de "${analysisName}"`,
                    });
                } else {
                    // Revisión de subanálisis
                    const existingSubNames = analysisInSample.subAnalyses.map(
                        (s) => s.subAnalysesName,
                    );

                    expectedSubs.forEach((subName) => {
                        const exists = existingSubNames.includes(subName);
                        if (!exists) {
                            result.push({
                                analysis: analysisName,
                                missingSubAnalysis: subName,
                                message: `Falta el tipo de análisis "${subName}" en el analisis "${analysisName}"`,
                            });
                        }
                    });

                    // Revisión de documentos vacíos
                    analysisInSample.subAnalyses.forEach((s) => {
                        if (!s.document) {
                            result.push({
                                analysis: analysisName,
                                missingDocumentFor: s.subAnalysesName,
                                message: `Falta documento en subanálisis "${s.subAnalysesName}" de "${analysisName}"`,
                            });
                        }
                    });
                }
            },
        );

        setMissingDocs(result);
        onOpen();
    };

    return (
        <>
            <Button
                onPress={checkMissingDocs}
                className="bg-blue-600 text-white transition hover:bg-blue-700"
                endContent={
                    <HiOutlineClipboardDocumentCheck  className="size-5" />
                }
            >
                Comprobar
            </Button>

            {isOpen && (
                <Modal isOpen={isOpen} onClose={onClose} size="5xl">
                    <ModalContent>
                        {(onClose) => (
                            <>
                                <ModalHeader className="text-lg font-bold">
                                    Documentos Faltantes
                                </ModalHeader>
                                <ModalBody>
                                    <div>
                                        {missingDocs.length === 0 ? (
                                            <p className="text-green-600">
                                                Todos los subanálisis están
                                                completos.
                                            </p>
                                        ) : (
                                            <div className="overflow-x-auto">
                                                <table className="min-w-full border border-gray-200 text-left text-sm">
                                                    <thead className="bg-gray-100 text-gray-700">
                                                        <tr>
                                                            <th className="border-b px-4 py-2">
                                                                Análisis
                                                            </th>
                                                            <th className="border-b px-4 py-2">
                                                                Tipo de análisis
                                                                faltante
                                                            </th>
                                                            <th className="border-b px-4 py-2">
                                                                Documento
                                                                faltante
                                                            </th>
                                                            <th className="border-b px-4 py-2">
                                                                Mensaje
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {missingDocs.map(
                                                            (item, index) => (
                                                                <tr
                                                                    key={index}
                                                                    className="border-t"
                                                                >
                                                                    <td className="border-b px-4 py-2">
                                                                        {
                                                                            item.analysis
                                                                        }
                                                                    </td>
                                                                    <td className="border-b px-4 py-2">
                                                                        {item.missingSubAnalysis ||
                                                                            "-"}
                                                                    </td>
                                                                    <td className="border-b px-4 py-2">
                                                                        {item.missingDocumentFor ||
                                                                            (item.missingAll
                                                                                ? "Todos"
                                                                                : "-")}
                                                                    </td>
                                                                    <td className="border-b px-4 py-2">
                                                                        {
                                                                            item.message
                                                                        }
                                                                    </td>
                                                                </tr>
                                                            ),
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </ModalBody>
                                <ModalFooter>
                                    <Button
                                        color="danger"
                                        variant="light"
                                        onPress={onClose}
                                    >
                                        Cerrar
                                    </Button>
                                </ModalFooter>
                            </>
                        )}
                    </ModalContent>
                </Modal>
            )}
        </>
    );
};

export default DocumentChecker;
