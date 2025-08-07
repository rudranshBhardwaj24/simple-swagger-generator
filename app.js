const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Generated Swagger",
    version: "1.0.0",
  },
  paths: {},
  components: {
    schemas: {},
  },
};

function updateSwaggerOutput() {
  document.getElementById("swaggerOutput").textContent = JSON.stringify(
    swagger,
    null,
    2
  );
}

function mapType(t) {
  if (!t || typeof t !== "string") return "string"; // default to string if type is invalid
  switch (t.toLowerCase()) {
    case "int":
    case "integer":
      return "integer";
    case "bool":
    case "boolean":
      return "boolean";
    default:
      return "string";
  }
}

function addSchema() {
  const name = document.getElementById("schemaName").value.trim();
  const rawProps = document.getElementById("schemaProperties").value.trim();
  if (!name || !rawProps) return;

  const propsArray = rawProps.split(",");
  const properties = {};
  const required = [];

  propsArray.forEach((prop) => {
    const parts = prop.split(":");
    if (parts.length < 2) return;

    const [propName, type, isRequired] = parts.map((p) => p.trim());
    if (!propName || !type) return;

    properties[propName] = { type: mapType(type) };
    if (isRequired === "true") required.push(propName);
  });

  swagger.components.schemas[name] = {
    type: "object",
    properties,
  };
  if (required.length > 0) {
    swagger.components.schemas[name].required = required;
  }

  updateSwaggerOutput();
  updateSchemaDropdowns();
  document.getElementById("schemaName").value = "";
  document.getElementById("schemaProperties").value = "";
}

function addPath() {
  const path = document.getElementById("path").value.trim();
  const method = document.getElementById("method").value.trim().toLowerCase();
  const summary = document.getElementById("summary").value.trim();
  const rawParams = document.getElementById("parameters").value.trim();
  const reqSchema = document.getElementById("requestSchema").value;
  const resSchema = document.getElementById("responseSchema").value;

  if (!path || !method) return;

  const pathObj = {
    summary,
    responses: {
      200: {
        description: "Success",
      },
    },
  };

  if (rawParams) {
    pathObj.parameters = rawParams.split(",").map((p) => {
      const [name, type, required] = p.split(":").map((part) => part.trim());
      return {
        name,
        in: "query",
        required: required === "true",
        schema: { type: mapType(type) },
      };
    });
  }

  if (reqSchema) {
    pathObj.requestBody = {
      content: {
        "application/json": {
          schema: {
            $ref: `#/components/schemas/${reqSchema}`,
          },
        },
      },
    };
  }

  if (resSchema) {
    pathObj.responses[200].content = {
      "application/json": {
        schema: {
          $ref: `#/components/schemas/${resSchema}`,
        },
      },
    };
  }

  if (!swagger.paths[path]) {
    swagger.paths[path] = {};
  }

  swagger.paths[path][method] = pathObj;

  updateSwaggerOutput();

  // Reset inputs
  document.getElementById("path").value = "";
  document.getElementById("method").value = "get";
  document.getElementById("summary").value = "";
  document.getElementById("parameters").value = "";
  document.getElementById("requestSchema").value = "";
  document.getElementById("responseSchema").value = "";
}

function updateSchemaDropdowns() {
  const dropdowns = document.querySelectorAll(".schema-dropdown");
  dropdowns.forEach((dropdown) => {
    const current = dropdown.value;
    dropdown.innerHTML = '<option value="">-- Select Schema --</option>';
    Object.keys(swagger.components.schemas).forEach((schema) => {
      const option = document.createElement("option");
      option.value = schema;
      option.textContent = schema;
      dropdown.appendChild(option);
    });
    dropdown.value = current;
  });
}

function downloadJSON() {
  const blob = new Blob([JSON.stringify(swagger, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "swagger.json";
  a.click();
  URL.revokeObjectURL(url);
}

function copyJSON() {
  navigator.clipboard
    .writeText(JSON.stringify(swagger, null, 2))
    .then(() => alert("Copied to clipboard!"))
    .catch(() => alert("Failed to copy."));
}

// Initialize on load
updateSwaggerOutput();
