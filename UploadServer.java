import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;

public class UploadServer {

    // Hardcoded absolute paths to guarantee Windows writes into your XAMPP folder correctly
    private static final String UPLOAD_DIR = "C:/xampp/htdocs/daniel/uploads/";
    private static final String DATA_FILE = "C:/xampp/htdocs/daniel/uploads.json";

    public static void main(String[] args) throws IOException {
        File dir = new File(UPLOAD_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
        }

        HttpServer server = HttpServer.create(new InetSocketAddress(8081), 0);
        server.createContext("/upload", new UploadHandler());
        server.setExecutor(null); 
        System.out.println("Java Upload Server running beautifully on port 8081...");
        server.start();
    }

    static class UploadHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendCorsHeaders(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendResponse(exchange, 405, "<h2>❌ Method Not Allowed</h2>");
                return;
            }

            try {
                String contentType = exchange.getRequestHeaders().getFirst("Content-Type");
                if (contentType == null || !contentType.contains("multipart/form-data")) {
                    sendResponse(exchange, 400, "<h2>❌ Bad Request</h2>");
                    return;
                }

                InputStream is = exchange.getRequestBody();
                byte[] body = is.readAllBytes();

                System.out.println("\n[Server] Received upload request. Total bytes: " + body.length);

                String bodyStr = new String(body, StandardCharsets.ISO_8859_1);
                String course = parseField(bodyStr, "name=\"course\"");
                String year = parseField(bodyStr, "name=\"year\"");
                String fileName = parseFileName(bodyStr);

                System.out.println("[Server] Extracted Course: " + course);
                System.out.println("[Server] Extracted Year: " + year);
                System.out.println("[Server] Extracted Filename: " + fileName);

                byte[] fileData = parseFileContent(bodyStr, body);

                if (fileData != null && !fileName.isEmpty()) {
                    String uniqueName = (System.currentTimeMillis() / 1000) + "_" + fileName;
                    Files.write(Paths.get(UPLOAD_DIR + uniqueName), fileData);
                    
                    updateJsonLog(course, year, uniqueName);
                    System.out.println("✅ [Success] Saved to " + UPLOAD_DIR + uniqueName);

                    // Automatic redirect HTML response added here
                    String htmlResponse = "<html><head>" +
                                          "<meta http-equiv='refresh' content='2;url=http://localhost/daniel/pastquestions.php'>" +
                                          "<style>body{font-family:sans-serif; text-align:center; padding-top:50px; background:#f4f7f6;}" +
                                          ".card{background:white; padding:30px; display:inline-block; border-radius:8px; box-shadow:0 4px 6px rgba(0,0,0,0.1);}" +
                                          "h2{color:#2ecc71;}</style></head><body>" +
                                          "<div class='card'>" +
                                          "<h2>✅ Upload Successful!</h2>" +
                                          "<p>Redirecting you to Access Past Questions...</p>" +
                                          "</div></body></html>";
                                          
                    sendResponse(exchange, 200, htmlResponse);
                } else {
                    System.out.println("❌ [Failed] File contents or filename could not be parsed.");
                    sendResponse(exchange, 400, "<h2>❌ Upload Failed: Missing file payload</h2>");
                }

            } catch (Exception e) {
                System.out.println("❌ [Error] Exception processing file upload:");
                e.printStackTrace();
                sendResponse(exchange, 500, "<h2>❌ Internal Server Error</h2>");
            }
        }

        private String parseField(String body, String fieldName) {
            int index = body.indexOf(fieldName);
            if (index == -1) return "";
            int start = body.indexOf("\r\n\r\n", index) + 4;
            int end = body.indexOf("\r\n", start);
            return body.substring(start, end).trim();
        }

        private String parseFileName(String body) {
            int index = body.indexOf("filename=\"");
            if (index == -1) return "";
            int start = index + 10;
            int end = body.indexOf("\"", start);
            return body.substring(start, end);
        }

        private byte[] parseFileContent(String bodyStr, byte[] rawBody) {
            int fileHeaderIndex = bodyStr.indexOf("filename=\"");
            if (fileHeaderIndex == -1) return null;

            int startPos = bodyStr.indexOf("\r\n\r\n", fileHeaderIndex) + 4;
            int boundaryIndex = bodyStr.indexOf("\r\n--", startPos);
            if (boundaryIndex == -1) return null;

            int length = boundaryIndex - startPos;
            byte[] fileBytes = new byte[length];
            System.arraycopy(rawBody, startPos, fileBytes, 0, length);
            return fileBytes;
        }

        private synchronized void updateJsonLog(String course, String year, String filename) throws IOException {
            File jsonFile = new File(DATA_FILE);
            StringBuilder records = new StringBuilder();

            if (jsonFile.exists() && jsonFile.length() > 0) {
                String content = Files.readString(jsonFile.toPath(), StandardCharsets.UTF_8).trim();
                if (content.startsWith("[") && content.endsWith("]")) {
                    records.append(content, 0, content.length() - 1).append(",");
                }
            } else {
                records.append("[");
            }

            String newEntry = String.format("{\"course\":\"%s\",\"year\":\"%s\",\"file\":\"%s\"}", course, year, filename);
            records.append(newEntry).append("]");
            Files.writeString(jsonFile.toPath(), records.toString(), StandardCharsets.UTF_8);
        }

        private void sendCorsHeaders(HttpExchange exchange) {
            exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
            exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
        }

        private void sendResponse(HttpExchange exchange, int statusCode, String responseHtml) throws IOException {
            byte[] bytes = responseHtml.getBytes(StandardCharsets.UTF_8);
            sendCorsHeaders(exchange);
            exchange.getResponseHeaders().set("Content-Type", "text/html; charset=UTF-8");
            exchange.sendResponseHeaders(statusCode, bytes.length);
            OutputStream os = exchange.getResponseBody();
            os.write(bytes);
            os.close();
        }
    }
}