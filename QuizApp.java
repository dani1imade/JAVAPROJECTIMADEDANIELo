import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

class Question {
    String question;
    String[] options;
    int correct;

    public Question(String question, String[] options, int correct) {
        this.question = question;
        this.options = options;
        this.correct = correct;
    }
}

public class QuizApp {
    static List<Question> questions = new ArrayList<>();
    static int score = 0;

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        // Sample questions
        questions.add(new Question(
                "What is the capital of Nigeria?",
                new String[]{"Abuja", "Lagos", "Kano", "Ibadan"},
                0));

        questions.add(new Question(
                "Which language is used for Android development?",
                new String[]{"Python", "Java", "PHP", "C#"},
                1));

        // Display questions
        for (int i = 0; i < questions.size(); i++) {
            Question q = questions.get(i);

            System.out.println("\nQuestion " + (i + 1) + " of " + questions.size());
            System.out.println(q.question);

            char optionLetter = 'A';
            for (String option : q.options) {
                System.out.println(optionLetter + ": " + option);
                optionLetter++;
            }

            System.out.print("Enter your answer (A-D): ");
            String answer = scanner.next().toUpperCase();

            int selected = answer.charAt(0) - 'A';

            if (selected == q.correct) {
                System.out.println("Correct!");
                score++;
            } else {
                System.out.println("Incorrect!");
                System.out.println("Correct answer: "
                        + (char) ('A' + q.correct)
                        + ": " + q.options[q.correct]);
            }
        }

        System.out.println("\nQuiz Complete!");
        System.out.println("Final Score: " + score + "/" + questions.size());

        scanner.close();
    }
}