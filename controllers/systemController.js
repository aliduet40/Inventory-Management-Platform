import fs from 'fs/promises';
import path from 'path';
import pkg from '../package.json' assert { type: 'json' };

export default async (req, res, next) => {
  try {
    const bigJsonPath = path.resolve('data/large.json'); // ensure exists
    const content = await fs.readFile(bigJsonPath, 'utf-8'); // async
    // event-loop timing demo
    const timings = {};
    const start = Date.now();
    await new Promise((resolve) => {
      setTimeout(() => {
        timings.setTimeout = Date.now() - start;
        resolve();
      }, 0);
    });
    await new Promise((resolve) => {
      setImmediate(() => {
        timings.setImmediate = Date.now() - start;
        resolve();
      });
    });
    await Promise.resolve().then(() => {
      timings.promise = Date.now() - start;
    });

    res.json({
      version: pkg.version,
      bigJsonSize: content.length,
      timings
    });
  } catch (err) {
    next(err);
  }
};
