<?php

$folder = "uploads/";
$files = scandir($folder);

$query = isset($_GET['q']) ? strtolower($_GET['q']) : "";

$results = [];

foreach($files as $file){

    if($file == "." || $file == "..") continue;

    if($query == "" || strpos(strtolower($file), $query) !== false){
        $results[] = $file;
    }
}

?>

<!DOCTYPE html>
<html>
<head>
    <title>Search Results</title>

    <style>

/* =========================
   BACKGROUND
========================= */

body{
    margin:0;
    font-family:Segoe UI, sans-serif;

    background:linear-gradient(135deg,#0f172a,#1e293b);
    min-height:100vh;
    color:white;
}

/* =========================
   HEADER
========================= */

.header{
    text-align:center;
    padding:40px 20px;
}

.header h1{
    font-size:2.5rem;
    margin-bottom:10px;
}

.header p{
    opacity:0.8;
}

/* =========================
   SEARCH BOX
========================= */

.search-box{
    text-align:center;
    margin:20px;
}

.search-box input{
    width:70%;
    max-width:600px;
    padding:15px;
    border:none;
    border-radius:30px;
    outline:none;
    font-size:16px;
}

/* =========================
   CARDS
========================= */

.container{
    width:90%;
    max-width:900px;
    margin:auto;
}

.card{
    background:rgba(255,255,255,0.08);
    backdrop-filter:blur(10px);

    padding:20px;
    margin:15px 0;

    border-radius:15px;

    display:flex;
    justify-content:space-between;
    align-items:center;

    box-shadow:0 10px 20px rgba(0,0,0,0.3);
}

.card h3{
    margin:0;
    font-size:18px;
}

/* =========================
   DOWNLOAD BUTTON
========================= */

.download-btn{
    padding:10px 18px;
    border-radius:12px;

    text-decoration:none;
    color:white;
    font-weight:bold;

    background:linear-gradient(135deg,#4f46e5,#06b6d4);

    transition:0.3s;
}

.download-btn:hover{
    transform:scale(1.05);
}

/* =========================
   NO RESULT
========================= */

.no-result{
    text-align:center;
    margin-top:50px;
    font-size:18px;
    opacity:0.7;
}

    </style>

</head>

<body>

<div class="header">
    <h1>🔍 Search Results</h1>
    <p>Find your past questions below</p>
</div>

<div class="search-box">
    <form method="GET">
        <input type="text" name="q" placeholder="Search again..." value="<?php echo $query; ?>">
    </form>
</div>

<div class="container">

<?php

if(count($results) == 0){
    echo "<div class='no-result'>❌ No files found</div>";
}

foreach($results as $file){

    echo "
    <div class='card'>
        <h3>📄 $file</h3>

        <a class='download-btn' href='uploads/$file' download>
            Download
        </a>
    </div>
    ";
}

?>

</div>

</body>
</html>