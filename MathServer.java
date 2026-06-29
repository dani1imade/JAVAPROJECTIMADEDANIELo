import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.io.OutputStream;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

public class MathServer {

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);
        server.createContext("/api/calculate", new ProMathHandler());
        server.setExecutor(null); 
        System.out.println("🚀 Advanced Java Math Engine online at http://localhost:8080");
        server.start();
    }

    static class ProMathHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                InputStream is = exchange.getRequestBody();
                String body = new String(is.readAllBytes(), StandardCharsets.UTF_8);
                
                double num1 = parseNumber(body, "num1");
                double num2 = parseNumber(body, "num2");
                String operator = parseString(body, "operator");

                String responseJSON;
                int statusCode;

                double result = 0;
                boolean isValid = true;
                String errorMsg = "";

                // Advanced Core Mathematical Operations
                switch (operator) {
                    case "+": result = num1 + num2; break;
                    case "-": result = num1 - num2; break;
                    case "*": result = num1 * num2; break;
                    case "/": 
                        if (num2 == 0) { isValid = false; errorMsg = "Div/0 Error"; }
                        else { result = num1 / num2; }
                        break;
                    case "^": 
                        result = Math.pow(num1, num2); 
                        if (Double.isNaN(result) || Double.isInfinite(result)) {
                            isValid = false; errorMsg = "Imaginary/Infinite";
                        }
                        break;
                    case "sqrt": 
                        if (num1 < 0) { isValid = false; errorMsg = "Complex Num"; }
                        else { result = Math.sqrt(num1); }
                        break;
                    case "%": 
                        if (num2 == 0) { isValid = false; errorMsg = "Mod/0 Error"; }
                        else { result = num1 % num2; }
                        break;
                    default:
                        isValid = false;
                        errorMsg = "Invalid Op";
                        break;
                }

                if (isValid) {
                    // Check if result is whole number to drop trailing zeros cleanly
                    if (result == (long) result) {
                        responseJSON = String.format("{\"result\": \"%d\"}", (long) result);
                    } else {
                        responseJSON = String.format("{\"result\": \"%.4f\"}", result);
                    }
                    statusCode = 200;
                } else {
                    responseJSON = String.format("{\"error\": \"%s\"}", errorMsg);
                    statusCode = 400;
                }

                byte[] responseBytes = responseJSON.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(statusCode, responseBytes.length);
                OutputStream os = exchange.getResponseBody();
                os.write(responseBytes);
                os.close();
            }
        }

        private double parseNumber(String json, String field) {
            String pattern = "\"" + field + "\"\\s*:\\s*(-?[0-9.]+)";
            java.util.regex.Matcher m = java.util.regex.Pattern.compile(pattern).matcher(json);
            return m.find() ? Double.parseDouble(m.group(1)) : 0.0;
        }

        private String parseString(String json, String field) {
            String pattern = "\"" + field + "\"\\s*:\\s*\"([^\"]*)\"";
            java.util.regex.Matcher m = java.util.regex.Pattern.compile(pattern).matcher(json);
            return m.find() ? m.group(1) : "";
        }
    }
}