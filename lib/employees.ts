import employeesData from "@/lib/data/employees.json";
import type { Employee } from "@/lib/types";

export const employees: Employee[] = employeesData as Employee[];

export function findEmployee(employeeId: string): Employee | undefined {
  return employees.find((e) => e.id === employeeId);
}

export function findManager(employee: Employee): Employee | undefined {
  if (!employee.managerId) return undefined;
  return findEmployee(employee.managerId);
}
