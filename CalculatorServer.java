
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.OutputStream;
import java.net.InetSocketAddress;

public class CalculatorServer {

    public static void main(String[] args) throws Exception {

        // Server runs on port 9999
        HttpServer server =
                HttpServer.create(new InetSocketAddress(9999), 0);

        server.createContext("/calculate", (HttpExchange exchange) -> {

            String query = exchange.getRequestURI().getQuery();

            double num1 = 0;
            double num2 = 0;
            String operation = "";

            if (query != null) {
                for (String p : query.split("&")) {
                    String[] pair = p.split("=");

                    if (pair[0].equals("num1")) {
                        num1 = Double.parseDouble(pair[1]);
                    } else if (pair[0].equals("num2")) {
                        num2 = Double.parseDouble(pair[1]);
                    } else if (pair[0].equals("operation")) {
                        operation = pair[1];
                    }
                }
            }

            double result = 0;

            switch (operation) {
                case "add":
                    result = num1 + num2;
                    break;

                case "subtract":
                    result = num1 - num2;
                    break;

                case "multiply":
                    result = num1 * num2;
                    break;

                case "divide":
                    if (num2 != 0) {
                        result = num1 / num2;
                    } else {
                        String response = "Cannot divide by zero";

                        exchange.getResponseHeaders()
                                .add("Access-Control-Allow-Origin", "*");
                        exchange.getResponseHeaders()
                                .set("Content-Type", "text/plain");

                        exchange.sendResponseHeaders(
                                200,
                                response.getBytes().length
                        );

                        OutputStream os =
                                exchange.getResponseBody();
                        os.write(response.getBytes());
                        os.close();
                        return;
                    }
                    break;
            }

            String response = String.valueOf(result);

            exchange.getResponseHeaders()
                    .add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders()
                    .set("Content-Type", "text/plain");

            exchange.sendResponseHeaders(
                    200,
                    response.getBytes().length
            );

            OutputStream os = exchange.getResponseBody();
            os.write(response.getBytes());
            os.close();
        });

        server.start();
        System.out.println("Calculator server running on port 9999");
    }
}

