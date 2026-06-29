import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.io.OutputStream;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class CgpaServer {

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(8085), 0);
        server.createContext("/api/cgpa", new CgpaHandler());
        server.setExecutor(null); 
        System.out.println("🎓 Java CGPA Processing Engine running on http://localhost:8080");
        server.start();
    }

    static class CgpaHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            // Setup CORS header permissions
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

                double totalPoints = 0;
                double totalUnits = 0;

                // Match both "unit" and "grade" key-value fields grouped inside the JSON string array
                Pattern pattern = Pattern.compile("\\{\\s*\"unit\"\\s*:\\s*([0-9.]+)\\s*,\\s*\"grade\"\\s*:\\s*([0-9.]+)\\s*\\}");
                Matcher matcher = pattern.matcher(body);

                while (matcher.find()) {
                    double unit = Double.parseDouble(matcher.group(1));
                    double grade = Double.parseDouble(matcher.group(2));

                    if (unit > 0) {
                        totalPoints += (unit * grade);
                        totalUnits += unit;
                    }
                }

                String responseJSON;
                int statusCode;

                if (totalUnits == 0) {
                    responseJSON = "{\"cgpa\": \"0.00\"}";
                    statusCode = 200;
                } else {
                    double cgpa = totalPoints / totalUnits;
                    // Format calculation cleanly to 2 decimal points
                    responseJSON = String.format("{\"cgpa\": \"%.2f\"}", cgpa);
                    statusCode = 200;
                }

                byte[] responseBytes = responseJSON.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(statusCode, responseBytes.length);
                OutputStream os = exchange.getResponseBody();
                os.write(responseBytes);
                os.close();
            }
        }
    }
}