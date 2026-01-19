export const PRODUCT_LIMITS = [5, 10, 20] as const;
export type ProductLimit = typeof PRODUCT_LIMITS[number];

export const PRODUCT_FORM_MESSAGES = {
  ID_REQUIRED: 'ID es requerido',
  ID_MIN_LENGTH: 'Mínimo 3 caracteres',
  ID_MAX_LENGTH: 'Máximo 10 caracteres',
  ID_EXISTS: 'El ID ya existe',
  NAME_REQUIRED: 'Nombre es requerido',
  NAME_MIN_LENGTH: 'Mínimo 5 caracteres',
  NAME_MAX_LENGTH: 'Máximo 100 caracteres',
  DESCRIPTION_REQUIRED: 'Descripción es requerida',
  DESCRIPTION_MIN_LENGTH: 'Mínimo 10 caracteres',
  DESCRIPTION_MAX_LENGTH: 'Máximo 200 caracteres',
  LOGO_REQUIRED: 'Logo es requerido',
  DATE_RELEASE_REQUIRED: 'Fecha es requerida',
  DATE_RELEASE_MIN: 'Debe ser igual o mayor a la fecha actual',
  DATE_REVISION_REQUIRED: 'Fecha es requerida'
} as const;

export const PRODUCT_NOTIFICATION_MESSAGES = {
  CREATED_SUCCESS: 'Producto creado exitosamente',
  UPDATED_SUCCESS: 'Producto actualizado exitosamente',
  DELETED_SUCCESS: 'Producto eliminado exitosamente',
  LOAD_ERROR: 'Error al cargar los productos',
  CREATE_ERROR: 'Error al crear el producto',
  UPDATE_ERROR: 'Error al actualizar el producto',
  DELETE_ERROR: 'Error al eliminar el producto',
  NOT_FOUND: 'Producto no encontrado'
} as const;
