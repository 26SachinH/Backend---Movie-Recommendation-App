const fastify = require('fastify')({ logger: true });
const sqlite3 = require('sqlite3').verbose();

fastify.register(require('@fastify/cors'), { origin: true });

const db = new sqlite3.Database('./movies.db');

db.run(`
  CREATE TABLE IF NOT EXISTS recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_input TEXT,
    recommended_movies TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

function getMovieRecommendations(input) {
  const moviesByGenre = {
    action: ["Mad Max: Fury Road", "John Wick", "The Dark Knight", "Gladiator"],
    romance: ["The Notebook", "Titanic", "La La Land", "Pride & Prejudice"],
    thriller: ["Gone Girl", "Se7en", "Shutter Island", "Prisoners"],
    default: ["Inception", "Interstellar", "Forrest Gump", "Fight Club"]
  };

  const key = Object.keys(moviesByGenre).find(k =>
    input.toLowerCase().includes(k)
  );

  return (moviesByGenre[key] || moviesByGenre.default).slice(0, 5);
}

fastify.post('/recommend', async (request, reply) => {
  const { userInput } = request.body;

  const recommendations = getMovieRecommendations(userInput);

  db.run(
    `INSERT INTO recommendations (user_input, recommended_movies) VALUES (?, ?)`,
    [userInput, JSON.stringify(recommendations)]
  );

  reply.send({ recommendations });
});

fastify.listen({ port: 3001 }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Backend running on ${address}`);
});

