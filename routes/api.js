'use strict';

const mongoose = require('mongoose');

mongoose.connect(process.env.DB);

const bookSchema = new mongoose.Schema({
  title:    { type: String, required: true },
  comments: { type: [String], default: [] },
});

const Book = mongoose.model('Book', bookSchema);

module.exports = function (app) {

  app.route('/api/books')

    .get(async function (req, res) {
      try {
        const books = await Book.find({}).lean();
        const result = books.map(book => ({
          _id:          book._id,
          title:        book.title,
          commentcount: book.comments.length,
        }));
        return res.json(result);
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    })

    .post(async function (req, res) {
      try {
        const title = req.body.title;
        if (!title) return res.send('missing required field title');

        const book = new Book({ title });
        const saved = await book.save();
        return res.json({ _id: saved._id, title: saved.title });
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    })

    .delete(async function (req, res) {
      try {
        await Book.deleteMany({});
        return res.send('complete delete successful');
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    });

  app.route('/api/books/:id')

    .get(async function (req, res) {
      try {
        const bookid = req.params.id;
        const book = await Book.findById(bookid).lean();
        if (!book) return res.send('no book exists');
        return res.json({
          _id:      book._id,
          title:    book.title,
          comments: book.comments,
        });
      } catch (err) {
        return res.send('no book exists');
      }
    })

    .post(async function (req, res) {
      try {
        const bookid = req.params.id;
        const comment = req.body.comment;

        if (!comment) return res.send('missing required field comment');

        const book = await Book.findByIdAndUpdate(
          bookid,
          { $push: { comments: comment } },
          { new: true }
        ).lean();

        if (!book) return res.send('no book exists');

        return res.json({
          _id:      book._id,
          title:    book.title,
          comments: book.comments,
        });
      } catch (err) {
        return res.send('no book exists');
      }
    })

    .delete(async function (req, res) {
      try {
        const bookid = req.params.id;
        const deleted = await Book.findByIdAndDelete(bookid);
        if (!deleted) return res.send('no book exists');
        return res.send('delete successful');
      } catch (err) {
        return res.send('no book exists');
      }
    });

};