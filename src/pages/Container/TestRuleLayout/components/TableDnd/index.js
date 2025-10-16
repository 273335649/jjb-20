import React, { useContext, useMemo } from 'react';

import { CSS } from '@dnd-kit/utilities';
import { DndContext } from '@dnd-kit/core';
import { Button, Table } from 'antd';
import { HolderOutlined } from '@ant-design/icons';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
	arrayMove,
	SortableContext,
	useSortable,
	verticalListSortingStrategy
} from '@dnd-kit/sortable';

const RowContext = React.createContext({});
const DragHandle = () => {
	const { setActivatorNodeRef, listeners } = useContext(RowContext);
	return (
		<Button
			ref={setActivatorNodeRef}
			type="text"
			size="small"
			icon={<HolderOutlined />}
			style={{
				cursor: 'move'
			}}
			{...listeners}
		/>
	);
};
const Row = props => {
	const {
		attributes,
		listeners,
		setNodeRef,
		setActivatorNodeRef,
		transform,
		transition,
		isDragging
	} = useSortable({
		id: props['data-row-key']
	});
	const style = {
		...props.style,
		transform: CSS.Translate.toString(transform),
		transition,
		...(isDragging ?
			{
				position: 'relative',
				zIndex: 9999
			}
		:	{})
	};
	const contextValue = useMemo(
		() => ({
			setActivatorNodeRef,
			listeners
		}),
		[setActivatorNodeRef, listeners]
	);
	return (
		<RowContext.Provider value={contextValue}>
			<tr
				ref={setNodeRef}
				style={style}
				{...props}
				{...attributes}
			/>
		</RowContext.Provider>
	);
};
const App = props => {
	const { id = '', dataSource, setDataSource } = props;
	const columns = [
		{
			key: 'sort',
			align: 'center',
			width: 80,
			render: () => <DragHandle />
		},
		...props.columns
	];
	const onDragEnd = ({ active, over }) => {
		if (active.id !== over?.id) {
			setDataSource(prevState => {
				const activeIndex = prevState.findIndex(
					record => record[id] === active?.id
				);
				const overIndex = prevState.findIndex(
					record => record[id] === over?.id
				);
				return arrayMove(prevState, activeIndex, overIndex);
			});
		}
	};
	return (
		<DndContext
			modifiers={[restrictToVerticalAxis]}
			onDragEnd={onDragEnd}
		>
			<SortableContext
				items={dataSource.map(i => i.id)}
				strategy={verticalListSortingStrategy}
			>
				<Table
					size="small"
					rowKey={id}
					columns={columns}
					pagination={false}
					components={{
						body: {
							row: Row
						}
					}}
					dataSource={dataSource}
				/>
			</SortableContext>
		</DndContext>
	);
};
export default App;
