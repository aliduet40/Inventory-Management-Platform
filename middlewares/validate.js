export const validate = (schema) => (req, res, next) => {
    try {
      const find_result = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params
      });

      req.validated = find_result;
      next();
    } catch (e) {
      return res.status(400).json({ message: e.errors ? e.errors : e.message });
    }
  };
  