
<!DOCTYPE html>
<html>
<head>
    <title>Access Past Questions</title>
    <link rel="stylesheet" href="portal.css">
</head>
<body>

<h1>📚 Access Past Questions</h1>

<div class="questions">

<?php

$file = "uploads.json";

if(file_exists($file)){

    $data = json_decode(file_get_contents($file), true);

    foreach($data as $q){

        echo "
        <div class='card'>

            <h3>{$q['course']} - {$q['year']}</h3>

            <a class='download-btn' href='uploads/{$q['file']}' download>
                📄 Download {$q['file']}
            </a>

        </div>
        ";
    }

}else{

    echo "<p>No past questions uploaded yet.</p>";

}

?>

</div>

</body>
</html>

