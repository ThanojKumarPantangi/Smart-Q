export const calculateWaitingTime = ({
  patientsAhead,
  slotDurationMinutes,
}) => {
  const slot = slotDurationMinutes || 10;

  // Patient is next → still needs current consultation slot time
  if (patientsAhead <= 0) {
    return {
      patientsAhead: 0,
      minMinutes: slot,
      maxMinutes: Math.ceil(slot * 1.2), 
    };
  }

  const baseMinutes = patientsAhead * slot;

  // Conservative buffer
  const minMinutes = Math.ceil(baseMinutes);
  const maxMinutes = Math.ceil(baseMinutes * 1.4);

  return {
    minMinutes,
    maxMinutes,
    patientsAhead,
  };
};