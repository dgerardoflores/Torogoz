import { Torogoz, TypeDocuments, type Department } from 'torogoz';
export class DepartmentService {
    readonly departments: Department[] = Torogoz.getDepartments();
    validate(document: string): boolean {
        return Torogoz.validateDocument({ typeDocument: TypeDocuments.DUI, document });
    }
}
