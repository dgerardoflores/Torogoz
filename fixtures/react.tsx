import { Torogoz, type Department } from 'torogoz';
export function Departments() {
    const departments: Department[] = Torogoz.getDepartments();
    return <ul>{departments.map(department => <li key={department.id}>{department.name}</li>)}</ul>;
}
