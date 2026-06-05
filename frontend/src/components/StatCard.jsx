const StatCard = ({ title, value, icon: Icon, color = 'bg-blue-500' }) => {
  return (
    <div className={`${color} text-white p-6 rounded-lg shadow-lg flex items-center justify-between`}>
      <div>
        <p className="text-sm font-medium opacity-90">{title}</p>
        <p className="text-3xl font-bold mt-2">{value}</p>
      </div>
      {Icon && (
        <div className="text-5xl opacity-20">
          <Icon />
        </div>
      )}
    </div>
  );
};

export default StatCard;
