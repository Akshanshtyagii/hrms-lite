const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES = ['Present', 'Absent'];

export function validateEmployee(body) {
  const { employeeId, fullName, email, department } = body || {};
  const errors = [];

  if (!employeeId || typeof employeeId !== 'string') {
    errors.push('Employee ID is required.');
  } else if (employeeId.trim().length === 0) {
    errors.push('Employee ID cannot be empty.');
  }

  if (!fullName || typeof fullName !== 'string') {
    errors.push('Full name is required.');
  } else if (fullName.trim().length === 0) {
    errors.push('Full name cannot be empty.');
  }

  if (!email || typeof email !== 'string') {
    errors.push('Email is required.');
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push('Please provide a valid email address.');
  }

  if (!department || typeof department !== 'string') {
    errors.push('Department is required.');
  } else if (department.trim().length === 0) {
    errors.push('Department cannot be empty.');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      employeeId: employeeId.trim(),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      department: department.trim(),
    },
  };
}

export function validateAttendance(body) {
  const { employeeId, date, status } = body || {};
  const errors = [];

  if (!employeeId || typeof employeeId !== 'string') {
    errors.push('Employee ID is required.');
  }

  if (!date || typeof date !== 'string') {
    errors.push('Date is required.');
  } else {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) {
      errors.push('Date must be a valid date.');
    }
  }

  if (!status || typeof status !== 'string') {
    errors.push('Status is required.');
  } else if (!VALID_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  return {
    valid: true,
    data: {
      employeeId,
      date: d,
      status: status.trim(),
    },
  };
}
