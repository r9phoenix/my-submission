import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

// A generic validator factory: pass it any Zod schema, get back an
// Express middleware that validates req.body against it before the
// request reaches the controller.
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    // Replace req.body with the parsed (and type-coerced/stripped)
    // data, so downstream code only ever sees validated shape —
    // never raw, unchecked input.
    req.body = result.data;
    next();
  };
}