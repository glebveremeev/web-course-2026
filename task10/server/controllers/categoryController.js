import * as categoryModel from '../models/categoryModel.js';
import { validateCategory } from '../validators.js';

export function list(req, res) {
  try {
    res.json(categoryModel.getAll());
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось получить категории' });
  }
}

export function create(req, res) {
  try {
    const error = validateCategory(req.body);
    if (error) return res.status(400).json({ error });

    res.status(201).json(categoryModel.create(req.body));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось создать категорию' });
  }
}
