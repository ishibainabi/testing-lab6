export const studentName = process.env.STUDENT_NAME;
export const studentGroup = process.env.STUDENT_GROUP;

if (!studentName || !studentGroup) {
  throw new Error('Не заданы STUDENT_NAME и STUDENT_GROUP');
}