package com.apismellifera.dto;

import lombok.Builder;
import lombok.Data;

/**
 * Represents a standardized response message structure for API responses.
 * <p>
 * This DTO (Data Transfer Object) is used to encapsulate the details of a response message
 * that is sent back to the client. It includes:
 * </p>
 * <ul>
 *     <li><b>success:</b> A boolean indicating the success or failure of the operation.</li>
 *     <li><b>message:</b> A string providing a descriptive message about the response or error.</li>
 *     <li><b>data:</b> An optional object containing any additional data to be included in the response.</li>
 * </ul>
 * <p>
 * The use of Lombok annotations simplifies the creation of getters, setters, and the builder pattern.
 * </p>
 *
 * @see lombok.Data
 * @see lombok.Builder
 */

@Data
@Builder
public class ResponseMessage {

    /**
     * Indicates whether the operation was successful or not.
     * <p>
     * This field helps clients determine if the operation they requested was completed successfully.
     * </p>
     */
    private Boolean success;

    /**
     * Provides a descriptive message about the response.
     * <p>
     * This message can be used to inform clients of the result of their request or provide additional
     * context about an error or operation status.
     * </p>
     */
    private String message;

    /**
     * Contains any additional data related to the response.
     * <p>
     * This field is optional and can be used to include extra information that the client might need.
     * For example, it could be a user object, a list of items, or other relevant data.
     * </p>
     */
    private Object data;
}