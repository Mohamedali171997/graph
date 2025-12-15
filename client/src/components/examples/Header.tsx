import Header from '../Header';

export default function HeaderExample() {
  return (
    <Header 
      onExport={() => console.log('Export clicked')} 
      onReset={() => console.log('Reset clicked')} 
    />
  );
}
