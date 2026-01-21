package com.liferay.salesforce.salesforce_lead_creator.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Map;
import lombok.Data;

@Data
public class ObjectActionRequest {

    // Representa el nodo "objectEntry" en el JSON
    @JsonProperty("objectEntry")
    private ObjectEntry objectEntry;

    // --- Clases Internas DTO ---

    @Data
    public static class ObjectEntry {
        
        // El campo "values" contiene los valores del formulario
        @JsonProperty("values")
        private Map<String, Object> values;
        
        // Puedes añadir otros campos de "objectEntry" si los necesitas
        // @JsonProperty("objectEntryId")
        // private long objectEntryId;
    }
    
    // Si quieres usar el DTO DTOBusinessAccountRequest, puedes usar esta estructura alternativa
    /*
    @JsonProperty("objectEntryDTOBusinessAccountRequest")
    private BusinessAccountRequest businessAccountRequest;

    @Data
    public static class BusinessAccountRequest {
        @JsonProperty("properties")
        private Map<String, Object> properties;
    }
    */
}