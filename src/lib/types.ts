export type Role = "admin" | "bibliotecario" | "lector";

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
  picture: string | null;
  role: Role;
  active: boolean;
  id_estudiante: number | null;
};

export type Libro = {
  id_libro: number;
  titulo: string;
  anio: number | null;
  isbn: string | null;
  paginas: number | null;
  disponible: boolean;
  id_categoria: number | null;
  id_editorial: number | null;
  categoria: { nombre: string } | null;
  editorial: { nombre: string } | null;
  libro_autor: { autor: { id_autor: number; nombre: string } }[];
};

export type Catalogos = {
  categorias: { id_categoria: number; nombre: string }[];
  editoriales: { id_editorial: number; nombre: string }[];
  autores: { id_autor: number; nombre: string }[];
};
